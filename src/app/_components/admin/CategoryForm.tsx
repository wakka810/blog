"use client";
import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { cn } from "cn";
import Button from "@/app/_components/ui/Button";
import Field, { controlClass, describedBy } from "@/app/_components/ui/Field";
import { useToast } from "@/app/_components/ui/Toast";
import { ApiError, errorMessage } from "@/app/_lib/api";
import {
  CATEGORY_NAME_MAX,
  CATEGORY_NAME_MIN,
  categoryInputSchema,
  type CategoryInput,
} from "@/app/_lib/schemas";

type Props = {
  defaultName?: string;
  takenNames: string[];
  submitLabel: string;
  onSubmit: (input: CategoryInput) => Promise<void>;
  resetOnSuccess?: boolean;
};

const CategoryForm: React.FC<Props> = (props) => {
  const {
    defaultName = "",
    takenNames,
    submitLabel,
    onSubmit,
    resetOnSuccess = false,
  } = props;
  const toast = useToast();

  const schema = useMemo(
    () =>
      categoryInputSchema.extend({
        name: categoryInputSchema.shape.name.refine(
          (name) => !takenNames.includes(name),
          "同じ名前のカテゴリが既に存在します",
        ),
      }),
    [takenNames],
  );

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isValid, isSubmitting },
  } = useForm<CategoryInput>({
    resolver: zodResolver(schema),
    defaultValues: { name: defaultName },
    mode: "onChange",
  });

  const submit = handleSubmit(async (input) => {
    try {
      await onSubmit(input);
      reset(resetOnSuccess ? { name: "" } : input);
    } catch (error) {
      if (error instanceof ApiError && [400, 409].includes(error.status)) {
        setError("name", { message: error.issues.name ?? error.message });
      } else {
        toast.error(errorMessage(error));
      }
    }
  });

  return (
    <form noValidate onSubmit={submit} className="max-w-md space-y-4">
      <Field
        id="name"
        label="カテゴリ名"
        error={errors.name?.message}
        hint={`${CATEGORY_NAME_MIN}文字以上${CATEGORY_NAME_MAX}文字以内`}
        required
      >
        <input
          id="name"
          type="text"
          autoComplete="off"
          aria-required
          aria-invalid={!!errors.name}
          aria-describedby={describedBy("name", errors.name?.message, "hint")}
          className={cn(controlClass(!!errors.name), "h-10")}
          {...register("name")}
        />
      </Field>
      <Button
        type="submit"
        variant="primary"
        loading={isSubmitting}
        disabled={!isDirty || !isValid}
      >
        {submitLabel}
      </Button>
    </form>
  );
};

export default CategoryForm;
