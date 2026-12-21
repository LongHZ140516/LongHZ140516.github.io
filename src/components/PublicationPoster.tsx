import { useRef, useState } from "react";
import {
  ArrowsOutSimple,
  X,
  ArrowUpRight,
  FileText,
  GithubLogo,
  Globe,
} from "@phosphor-icons/react";
import type { Publication } from "../content/types";
import { assetUrl, thumbnailUrl } from "../content/contentUtils";

interface PublicationPosterProps {
  publication: Publication;
  highlightedAuthor: string;
}

function formatAuthors(authors: string[], highlightedAuthor: string) {
  return authors.map((author, index) => {
    const isCurrentAuthor = author
      .toLowerCase()
      .includes(highlightedAuthor.toLowerCase());
    const separator = index < authors.length - 1 ? ", " : "";

    return (
      <span key={`${author}-${index}`}>
        {isCurrentAuthor ? <strong>{author}</strong> : author}
        {separator}
      </span>
    );
  });
}

export function PublicationPoster({
  publication,
  highlightedAuthor,
}: PublicationPosterProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState(false);
  const year = new Date(publication.date).getUTCFullYear();

  return (
    <article
      className={`publication-poster${
        publication.highlight ? " publication-poster--featured" : ""
      }`}
    >
      <div className="poster-media">
        <a
          href={publication.paperUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Read ${publication.title}`}
        >
          <img
            src={thumbnailUrl(publication.image)}
            alt={publication.imageAlt}
            loading="lazy"
            width="1600"
            height="900"
          />
        </a>
        <button
          className="icon-button figure-zoom"
          aria-label={`Enlarge figure for ${publication.title}`}
          aria-haspopup="dialog"
          title="Enlarge figure"
          type="button"
          onClick={() => {
            setPreview(true);
            dialog.current?.showModal();
          }}
        >
          <ArrowsOutSimple size={18} aria-hidden="true" />
        </button>
      </div>

      <dialog
        ref={dialog}
        className="figure-preview"
        aria-label={publication.title}
        onClose={() => setPreview(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        {preview && (
          <figure>
            <button
              type="button"
              className="icon-button"
              aria-label="Close figure"
              onClick={() => dialog.current?.close()}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <img src={assetUrl(publication.image)} alt={publication.imageAlt} />
            <figcaption>
              <a href={publication.paperUrl} target="_blank" rel="noreferrer">
                {publication.title}{" "}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <p>{formatAuthors(publication.authors, highlightedAuthor)}</p>
            </figcaption>
          </figure>
        )}
      </dialog>

      <div className="poster-copy">
        <div className="venue-line">
          <span>{publication.venue}</span>
          {!publication.venue.includes(String(year)) && (
            <span>
              {publication.paperUrl.startsWith("https://arxiv.org/") &&
                "arXiv "}
              {year}
            </span>
          )}
        </div>

        <h3>
          <a href={publication.paperUrl} target="_blank" rel="noreferrer">
            {publication.title}
          </a>
        </h3>
        <p className="authors">
          {formatAuthors(publication.authors, highlightedAuthor)}
        </p>

        <div className="tag-list" aria-label="Research topics">
          {publication.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>

        <div className="publication-links">
          <a href={publication.paperUrl} target="_blank" rel="noreferrer">
            <FileText size={17} weight="regular" aria-hidden="true" />
            Paper
            <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
          </a>
          {publication.openReviewUrl && (
            <a
              href={publication.openReviewUrl}
              target="_blank"
              rel="noreferrer"
            >
              OpenReview
              <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
            </a>
          )}
          {publication.githubUrl && (
            <a href={publication.githubUrl} target="_blank" rel="noreferrer">
              <GithubLogo size={17} weight="regular" aria-hidden="true" />
              Code
              <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
            </a>
          )}
          {publication.projectUrl && (
            <a href={publication.projectUrl} target="_blank" rel="noreferrer">
              <Globe size={17} weight="regular" aria-hidden="true" />
              Project
              <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
