"use client";
import { site } from "@/app/_lib/site";

type Props = {
  title?: string;
};

const PageTitle: React.FC<Props> = (props) => {
  const { title } = props;
  return <title>{title ? `${title} | ${site.name}` : site.name}</title>;
};

export default PageTitle;
