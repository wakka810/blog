"use client";

type Props = {
  title: string;
  children: React.ReactNode;
};

const Panel: React.FC<Props> = (props) => {
  const { title, children } = props;
  return (
    <section className="rounded-md border border-line bg-surface">
      <h2 className="border-b border-line px-4 py-2.5 text-sm font-medium">
        {title}
      </h2>
      <div className="p-4">{children}</div>
    </section>
  );
};

export default Panel;
