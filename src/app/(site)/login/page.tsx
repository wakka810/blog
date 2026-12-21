"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { cn } from "cn";
import Button from "@/app/_components/ui/Button";
import Field, {
  controlClass,
  describedBy,
  FieldError,
} from "@/app/_components/ui/Field";
import PageTitle from "@/app/_components/ui/PageTitle";
import { Loading } from "@/app/_components/ui/StateMessage";
import { useAuth } from "@/app/_hooks/useAuth";
import {
  loginErrorMessage,
  loginInputSchema,
  safeNextPath,
  type LoginInput,
} from "@/app/_lib/auth";
import { supabase } from "@/utils/supabase";

const LoginForm: React.FC = () => {
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get("next"));
  const { isLoading, session } = useAuth();
  const [loginError, setLoginError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginInputSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  // ログイン済みで開いた場合と、ログインに成功した場合の両方をここで移動させる。
  useEffect(() => {
    if (session) router.replace(next);
  }, [next, router, session]);

  const submit = handleSubmit(async (input) => {
    setLoginError("");
    try {
      const { error } = await supabase.auth.signInWithPassword(input);
      if (error) setLoginError(loginErrorMessage(error));
    } catch {
      setLoginError("ログイン処理中に予期せぬエラーが発生しました");
    }
  });

  if (isLoading || session) return <Loading />;

  return (
    <form noValidate onSubmit={submit} className="space-y-3.5">
      {loginError && <FieldError message={loginError} />}
      <Field
        id="email"
        label="メールアドレス"
        error={errors.email?.message}
        required
      >
        <input
          id="email"
          type="email"
          autoComplete="username"
          autoFocus
          aria-required
          aria-invalid={!!errors.email}
          aria-describedby={describedBy("email", errors.email?.message)}
          className={cn(controlClass(!!errors.email), "h-9 text-sm")}
          {...register("email")}
        />
      </Field>
      <Field
        id="password"
        label="パスワード"
        error={errors.password?.message}
        required
      >
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-required
          aria-invalid={!!errors.password}
          aria-describedby={describedBy("password", errors.password?.message)}
          className={cn(controlClass(!!errors.password), "h-9 text-sm")}
          {...register("password")}
        />
      </Field>
      <Button
        type="submit"
        variant="primary"
        loading={isSubmitting}
        className="w-full"
      >
        ログイン
      </Button>
    </form>
  );
};

const Page: React.FC = () => {
  return (
    <main className="mx-auto my-4 w-full max-w-sm">
      <PageTitle title="ログイン" />
      <section className="panel-box">
        <h1 className="panel-bar">管理者ログイン</h1>
        <div className="p-4">
          <p className="mb-4 text-xs leading-relaxed text-ink-soft">
            管理画面を開くには管理者のアカウントでログインしてください。
          </p>
          <Suspense fallback={<Loading />}>
            <LoginForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
};

export default Page;
