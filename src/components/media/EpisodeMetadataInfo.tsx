import type { ProviderDetails } from '../../services/episodeService'

export function EpisodeMetadataInfo({ details }: { details?: ProviderDetails & { release?: string } }) {
  if (!details) return null
  return <div className="mt-2 space-y-1 text-xs text-[#8FA3B3]">
    {details.stillUrl && <img src={details.stillUrl} alt="" loading="lazy" className="w-28 rounded" />}
    {details.airDate && <time dateTime={details.airDate}>{details.airDate}</time>}
    {details.runtime && <span> · {details.runtime} min</span>}
    {details.release && <p>{({ released: 'Released', upcoming: 'Upcoming', unknown: 'Release date unknown' } as Record<string, string>)[details.release]}</p>}
    {details.overview && <p>{details.overview}</p>}
  </div>
}

export function EpisodeMetadataStatus({ loading, fallback, total, tmdb }: {
  loading: boolean
  fallback: boolean
  total?: number
  tmdb?: boolean
}) {
  return <>
    {(loading || fallback || total != null) && <p className="my-2 text-xs text-[#8FA3B3]" role="status">
      {loading ? 'Loading metadata…' : fallback ? 'Catalog preview data' : `Episodes in this release: ${total}`}
    </p>}
    {tmdb && <MetadataCredits />}
  </>
}

export function MetadataCredits() {
  return <aside aria-label="Metadata credits" className="my-2 text-xs text-[#8FA3B3]">
      <a href="https://www.themoviedb.org/">
        <img alt="TMDB" width="64" src="https://www.themoviedb.org/assets/v4/logos/v2/blue_square_1_white-ff84c271cc8c93e00aa0264a425434c329089bdfc6a392987332b5f32903f75c.svg" />
      </a>
      <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
    </aside>
}
