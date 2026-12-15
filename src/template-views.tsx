import type { ReactNode } from "react";
import { Star } from "lucide-react";

export type TemplateDisplayMode = "browse" | "gallery" | "table";
export type TemplateWorkspaceMode = "use" | "edit";

export type TemplateCatalogItem = {
  id: string;
  title: string;
  description: string;
  detail: string;
  excerpt: string;
  favorite: boolean;
  category: string;
  variableCount: number;
  updatedAt?: string;
  icon?: ReactNode;
};

export function TemplateViewSwitch(props: {
  mode: TemplateDisplayMode;
  onChange: (mode: TemplateDisplayMode) => void;
}) {
  const options: { mode: TemplateDisplayMode; label: string }[] = [
    { mode: "browse", label: "Browse + Use" },
    { mode: "gallery", label: "Gallery" },
    { mode: "table", label: "Table" },
  ];

  return (
    <div className="template-view-switch" role="group" aria-label="Template view">
      {options.map((option) => (
        <button
          key={option.mode}
          type="button"
          className={props.mode === option.mode ? "is-active" : ""}
          aria-pressed={props.mode === option.mode}
          onClick={() => props.onChange(option.mode)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function TemplateWorkspaceTabs(props: {
  mode: TemplateWorkspaceMode;
  onChange: (mode: TemplateWorkspaceMode) => void;
}) {
  return (
    <div className="template-workspace-tabs" role="group" aria-label="Selected template">
      <button
        type="button"
        className={props.mode === "use" ? "is-active" : ""}
        aria-pressed={props.mode === "use"}
        onClick={() => props.onChange("use")}
      >
        Use
      </button>
      <button
        type="button"
        className={props.mode === "edit" ? "is-active" : ""}
        aria-pressed={props.mode === "edit"}
        onClick={() => props.onChange("edit")}
      >
        Edit
      </button>
    </div>
  );
}

export function TemplateCatalog(props: {
  items: TemplateCatalogItem[];
  mode: TemplateDisplayMode;
  selectedId: string | null;
  emptyText: string;
  onSelect: (id: string) => void;
  onFavorite: (id: string) => void;
}) {
  if (!props.items.length) {
    return <div className="empty-state">{props.emptyText}</div>;
  }

  const favoriteButton = (item: TemplateCatalogItem) => (
    <button
      className={`icon-action template-favorite-action${item.favorite ? " is-active" : ""}`}
      type="button"
      title={item.favorite ? "Remove favorite" : "Add favorite"}
      aria-label={`${item.favorite ? "Remove favorite from" : "Add favorite to"} ${item.title}`}
      aria-pressed={item.favorite}
      onClick={() => props.onFavorite(item.id)}
    >
      <Star aria-hidden="true" />
    </button>
  );

  if (props.mode === "table") {
    return (
      <div className="template-catalog-table-wrap">
        <table className="template-catalog-table">
          <thead>
            <tr>
              <th scope="col">Template</th>
              <th scope="col">Details</th>
              <th scope="col">Variables</th>
              <th scope="col">Updated</th>
              <th scope="col">Favorite</th>
            </tr>
          </thead>
          <tbody>
            {props.items.map((item) => (
              <tr key={item.id} className={item.id === props.selectedId ? "is-active" : ""}>
                <td>
                  <button type="button" className="template-catalog-title-button" onClick={() => props.onSelect(item.id)}>
                    {item.title}
                  </button>
                </td>
                <td className="template-catalog-table-detail" title={item.category}>{item.category || "—"}</td>
                <td>{item.variableCount}</td>
                <td>{item.updatedAt ? <time dateTime={item.updatedAt}>{new Date(item.updatedAt).toLocaleDateString()}</time> : "—"}</td>
                <td>{favoriteButton(item)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className={`template-catalog is-${props.mode}`}>
      {props.items.map((item) => (
        <article
          key={item.id}
          className={`template-catalog-item${item.id === props.selectedId ? " is-active" : ""}`}
        >
          <button type="button" className="template-catalog-main" onClick={() => props.onSelect(item.id)}>
            {item.icon ? <span className="template-catalog-icon">{item.icon}</span> : null}
            <span className="template-catalog-copy">
              <strong>{item.title}</strong>
              <span className="template-catalog-detail">{item.detail}</span>
              {item.description ? <span className="template-catalog-description">{item.description}</span> : null}
              {props.mode === "gallery" && item.excerpt && item.excerpt !== item.description ? (
                <span className="template-catalog-excerpt">Example: {item.excerpt}</span>
              ) : null}
            </span>
          </button>
          {favoriteButton(item)}
        </article>
      ))}
    </div>
  );
}
