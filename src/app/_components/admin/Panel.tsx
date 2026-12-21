"use client";

type Props = {
  title: string;
  children: React.ReactNode;
};

const Panel: React.FC<Props> = (props) => {
  const { title, children } = props;
  return (
    <section className="panel-box">
      <h2 className="panel-bar">{title}</h2>
      <div className="p-3.5">{children}</div>
    </section>
  );
};

export default Panel;
