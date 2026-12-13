type Props = {
  className?: string;
  inverted?: boolean;
};

const LogoMark: React.FC<Props> = (props) => {
  const { className, inverted = false } = props;
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect
        width="32"
        height="32"
        rx="6"
        className={inverted ? "fill-paper" : "fill-ink"}
      />
      <path
        d="M7 11l5 5-5 5"
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={inverted ? "stroke-ink" : "stroke-paper"}
      />
      <rect
        x="15"
        y="19"
        width="10"
        height="3"
        rx="1"
        className={inverted ? "fill-accent" : "fill-[#83cff9]"}
      />
    </svg>
  );
};

export default LogoMark;
