export default function SectionHeading({ eyebrow, title, text, align = "center", action }) {
  const center = align === "center";
  return (
    <div className={`mb-10 flex flex-col gap-4 ${center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}>
      <div className={center ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">{title}</h2>
        {text && <p className="mt-3 text-base text-base-content/65">{text}</p>}
      </div>
      {action}
    </div>
  );
}
