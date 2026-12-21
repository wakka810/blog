"use client";
import Footer from "@/app/_components/Footer";
import Header from "@/app/_components/Header";

type Props = {
  children: React.ReactNode;
};

const SiteLayout: React.FC<Props> = (props) => {
  const { children } = props;
  return (
    <div className="site-bg min-h-dvh">
      <div className="site-column mx-auto flex min-h-dvh w-full max-w-[680px] flex-col">
        <Header />
        <div className="min-w-0 flex-1 px-3 pb-3.5">{children}</div>
        <Footer />
      </div>
    </div>
  );
};

export default SiteLayout;
