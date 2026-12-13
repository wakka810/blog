"use client";
import Footer from "@/app/_components/Footer";
import Header from "@/app/_components/Header";

type Props = {
  children: React.ReactNode;
};

const SiteLayout: React.FC<Props> = (props) => {
  const { children } = props;
  return (
    <div className="site-sky flex min-h-dvh flex-col">
      <Header />
      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 md:py-10">
        {children}
      </div>
      <Footer />
    </div>
  );
};

export default SiteLayout;
