export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <div className="pb-8 pt-2">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="page-title">{title}</h1>
          {description ? (
            <p className="mt-4 max-w-2xl body-copy">{description}</p>
          ) : null}
        </div>
        {children ? <div className="flex flex-wrap items-center gap-2.5">{children}</div> : null}
      </div>
    </div>
  );
}