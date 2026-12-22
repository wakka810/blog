"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpFromBracket } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import CategoryPicker from "@/app/_components/admin/CategoryPicker";
import DraftBanner from "@/app/_components/admin/DraftBanner";
import Panel from "@/app/_components/admin/Panel";
import RichTextEditor from "@/app/_components/editor/RichTextEditor";
import Button, { LinkButton } from "@/app/_components/ui/Button";
import { useConfirm } from "@/app/_components/ui/ConfirmDialog";
import CoverImage from "@/app/_components/ui/CoverImage";
import Field, {
  controlClass,
  describedBy,
  FieldError,
} from "@/app/_components/ui/Field";
import { useToast } from "@/app/_components/ui/Toast";
import { useRevalidateBlogData } from "@/app/_hooks/useBlogData";
import { api, ApiError, errorMessage } from "@/app/_lib/api";
import { COVER_IMAGE_MAX_MB, uploadCoverImage } from "@/app/_lib/coverImage";
import { clearDraft, readDraft, writeDraft } from "@/app/_lib/draft";
import { formatDateTime } from "@/app/_lib/format";
import {
  postInputSchema,
  TITLE_MAX,
  type PostFormValues,
  type PostInput,
} from "@/app/_lib/schemas";
import { isCoverImage } from "@/app/_lib/url";
import type { PostDetail } from "@/app/_types/Post";

const EMPTY_VALUES: PostFormValues = {
  title: "",
  content: "",
  coverImageURL: "",
  categoryIds: [],
};

const AUTOSAVE_DELAY_MS = 800;
const FORM_ID = "post-form";

type SavedPost = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
};

const toFormValues = (post: PostDetail): PostFormValues => ({
  title: post.title,
  content: post.content,
  coverImageURL: post.coverImageURL,
  categoryIds: post.categories.map((category) => category.id),
});

const isSameValues = (a: PostFormValues, b: PostFormValues) =>
  a.title === b.title &&
  a.content === b.content &&
  a.coverImageURL === b.coverImageURL &&
  a.categoryIds.length === b.categoryIds.length &&
  a.categoryIds.every((id) => b.categoryIds.includes(id));

type Props = {
  post?: PostDetail;
};

const PostEditor: React.FC<Props> = (props) => {
  const { post } = props;
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const revalidate = useRevalidateBlogData();
  const pendingDraft = useRef<PostFormValues | null>(null);
  const draftKey = post ? `post:${post.id}` : "post:new";

  const [initialValues] = useState(() =>
    post ? toFormValues(post) : EMPTY_VALUES,
  );
  const [leftoverDraft, setLeftoverDraft] = useState(() => {
    const draft = readDraft<PostFormValues>(draftKey);
    return draft && !isSameValues(draft, initialValues) ? draft : null;
  });
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<PostFormValues, unknown, PostInput>({
    resolver: zodResolver(postInputSchema),
    defaultValues: initialValues,
  });
  const values = useWatch({ control });
  const coverImageURL = values.coverImageURL?.trim() ?? "";
  const isBusy = isSubmitting || isDeleting;

  const handleCoverImageFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    // 同じファイルを選び直しても change イベントが起きるようにする。
    event.target.value = "";
    if (!file) return;

    setIsUploading(true);
    try {
      const key = await uploadCoverImage(file);
      setValue("coverImageURL", key, {
        shouldDirty: true,
        shouldValidate: true,
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : errorMessage(error));
    } finally {
      setIsUploading(false);
    }
  };

  const flushDraft = useCallback(() => {
    if (!pendingDraft.current) return;
    writeDraft(draftKey, pendingDraft.current);
    pendingDraft.current = null;
  }, [draftKey]);

  // 入力直後に一覧へ戻ったり、タブを閉じたりした場合も最後の変更を残す。
  useEffect(() => {
    window.addEventListener("pagehide", flushDraft);
    return () => {
      window.removeEventListener("pagehide", flushDraft);
      flushDraft();
    };
  }, [flushDraft]);

  useEffect(() => {
    if (leftoverDraft) return;
    if (!isDirty) {
      pendingDraft.current = null;
      clearDraft(draftKey);
      return;
    }
    pendingDraft.current = { ...EMPTY_VALUES, ...values };
    const timer = setTimeout(flushDraft, AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [draftKey, flushDraft, isDirty, leftoverDraft, values]);

  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const finishEditing = (saved: PostFormValues) => {
    pendingDraft.current = null;
    clearDraft(draftKey);
    reset(saved);
  };

  const showError = (error: unknown) => {
    if (error instanceof ApiError) {
      for (const [field, message] of Object.entries(error.issues)) {
        if (field in EMPTY_VALUES) {
          setError(field as keyof PostFormValues, { message });
        }
      }
    }
    toast.error(errorMessage(error));
  };

  const savePost = async (input: PostInput) => {
    try {
      if (post) {
        const saved = await api.put<SavedPost>(
          `/api/admin/posts/${encodeURIComponent(post.id)}`,
          input,
        );
        finishEditing({ ...input, content: saved.content });
        await revalidate();
        toast.success("投稿を更新しました", {
          label: "表示する",
          href: `/posts/${encodeURIComponent(post.id)}`,
        });
      } else {
        const saved = await api.post<SavedPost>("/api/admin/posts", input);
        finishEditing({ ...input, content: saved.content });
        await revalidate();
        toast.success("投稿を公開しました");
        router.push(`/posts/${encodeURIComponent(saved.id)}`);
      }
    } catch (error) {
      showError(error);
    }
  };

  const handleDelete = async () => {
    if (!post) return;
    const confirmed = await confirm({
      title: "この投稿を削除しますか？",
      body: `「${post.title}」を削除します。この操作は取り消せません。`,
      confirmLabel: "削除する",
    });
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await api.delete(`/api/admin/posts/${encodeURIComponent(post.id)}`);
      finishEditing(initialValues);
      await revalidate();
      toast.success(`「${post.title}」を削除しました`);
      router.replace("/admin/posts");
    } catch (error) {
      showError(error);
      setIsDeleting(false);
    }
  };

  const title = post ? "投稿を編集" : "新規投稿";
  const back = { href: "/admin/posts", label: "投稿一覧" };
  const createdAt = post && formatDateTime(post.createdAt);
  const updatedAt = post && formatDateTime(post.updatedAt);

  if (leftoverDraft) {
    return (
      <>
        <AdminPageHeader title={title} back={back} />
        <DraftBanner
          onRestore={() => {
            reset(leftoverDraft, { keepDefaultValues: true });
            setLeftoverDraft(null);
          }}
          onDiscard={() => {
            clearDraft(draftKey);
            setLeftoverDraft(null);
          }}
        />
      </>
    );
  }

  return (
    <>
      <AdminPageHeader
        title={title}
        back={back}
        description={
          (post || isDirty) && (
            <>
              {createdAt && `作成 ${createdAt}`}
              {updatedAt !== createdAt && ` ・ 更新 ${updatedAt}`}
              {isDirty && (
                <span className="font-medium text-warn">
                  {post && " ・ "}未保存の変更があります
                </span>
              )}
            </>
          )
        }
      >
        {post && (
          <Button
            variant="dangerGhost"
            loading={isDeleting}
            disabled={isSubmitting}
            onClick={handleDelete}
          >
            削除
          </Button>
        )}
        {post && (
          <LinkButton href={`/posts/${encodeURIComponent(post.id)}`}>
            表示
          </LinkButton>
        )}
        <Button
          type="submit"
          form={FORM_ID}
          variant="primary"
          loading={isSubmitting}
          disabled={isDeleting}
        >
          {post ? "更新する" : "公開する"}
        </Button>
      </AdminPageHeader>

      <form
        id={FORM_ID}
        noValidate
        onSubmit={(event) => handleSubmit(savePost)(event)}
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start"
      >
        <fieldset disabled={isBusy} className="min-w-0 space-y-5">
          <Field
            id="title"
            label="タイトル"
            error={errors.title?.message}
            required
          >
            <input
              id="title"
              type="text"
              autoComplete="off"
              maxLength={TITLE_MAX}
              aria-required
              aria-invalid={!!errors.title}
              aria-describedby={describedBy("title", errors.title?.message)}
              className={cn(
                controlClass(!!errors.title),
                "h-12 text-lg font-bold",
              )}
              {...register("title")}
            />
          </Field>

          <div className="space-y-1.5">
            <p
              id="content-label"
              className="font-serif text-xs font-bold text-ink"
            >
              本文
              <span className="ml-1 text-danger" aria-hidden="true">
                *
              </span>
            </p>
            <Controller
              name="content"
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  ref={field.ref}
                  value={field.value}
                  onChange={field.onChange}
                  labelledBy="content-label"
                  errorId={describedBy("content", errors.content?.message)}
                />
              )}
            />
            {errors.content?.message && (
              <FieldError id="content-error" message={errors.content.message} />
            )}
          </div>
        </fieldset>

        <fieldset disabled={isBusy} className="min-w-0 space-y-4">
          <Panel title="カテゴリ">
            <Controller
              name="categoryIds"
              control={control}
              render={({ field }) => (
                <CategoryPicker value={field.value} onChange={field.onChange} />
              )}
            />
            {errors.categoryIds?.message && (
              <div className="mt-2">
                <FieldError message={errors.categoryIds.message} />
              </div>
            )}
          </Panel>

          <Panel title="カバー画像">
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              hidden
              aria-label="アップロードする画像"
              onChange={handleCoverImageFile}
            />
            <Button
              loading={isUploading}
              onClick={() => fileInput.current?.click()}
              className="mb-3 w-full"
            >
              {!isUploading && <FontAwesomeIcon icon={faArrowUpFromBracket} />}
              画像をアップロード
            </Button>
            <Field
              id="coverImageURL"
              label="画像の保存先またはURL"
              error={errors.coverImageURL?.message}
              hint={`${COVER_IMAGE_MAX_MB}MB までの画像をアップロードすると自動で入力されます`}
              required
            >
              <input
                id="coverImageURL"
                type="text"
                autoComplete="off"
                placeholder="https://"
                aria-required
                aria-invalid={!!errors.coverImageURL}
                aria-describedby={describedBy(
                  "coverImageURL",
                  errors.coverImageURL?.message,
                  "hint",
                )}
                className={cn(
                  controlClass(!!errors.coverImageURL),
                  "h-10 text-sm",
                )}
                {...register("coverImageURL")}
              />
            </Field>
            {isCoverImage(coverImageURL) && (
              <CoverImage
                src={coverImageURL}
                alt="カバー画像のプレビュー"
                className="mt-3 border border-ink"
              />
            )}
          </Panel>
        </fieldset>

        <Button
          type="submit"
          variant="primary"
          loading={isSubmitting}
          disabled={isDeleting}
          className="w-full lg:hidden"
        >
          {post ? "更新する" : "公開する"}
        </Button>
      </form>
    </>
  );
};

export default PostEditor;
