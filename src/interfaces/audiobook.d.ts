import type { Pagination } from './api';

export interface AudiobookAuthor {
  /** @description The name of the author. */
  name: string;
}

export interface AudiobookNarrator {
  /** @description The name of the narrator. */
  name: string;
}

export interface AudiobookChapter {
  /** @description A URL to a 30 second preview (MP3 format) of the chapter. null if not available. */
  audio_preview_url: string | null;

  /** @description A list of the countries in which the chapter can be played. */
  available_markets?: string[];

  /** @description The number of the chapter. */
  chapter_number: number;

  /** @description A description of the chapter. HTML tags are stripped away. */
  description: string;

  /** @description A description of the chapter. May contain HTML tags. */
  html_description?: string;

  /** @description The chapter length in milliseconds. */
  duration_ms: number;

  /** @description Whether or not the chapter has explicit content. */
  explicit: boolean;

  /** @description External URLs for this chapter. */
  external_urls: {
    spotify: string;
  };

  /** @description A link to the Web API endpoint providing full details of the chapter. */
  href: string;

  /** @description The Spotify ID for the chapter. */
  id: string;

  /** @description The cover art for the chapter in various sizes, widest first. */
  images: {
    url: string;
    height: number;
    width: number;
  }[];

  /** @description True if the chapter is playable in the given market. */
  is_playable: boolean;

  /** @description A list of the languages used in the chapter, identified by their ISO 639-1 code. */
  languages: string[];

  /** @description The name of the chapter. */
  name: string;

  /** @description The date the chapter was first released. */
  release_date: string;

  /** @description The precision with which release_date value is known. */
  release_date_precision: string;

  /** @description The user's most recent position in the chapter. */
  resume_point?: {
    fully_played: boolean;
    resume_position_ms: number;
  };

  /** @description Included when a content restriction is applied. */
  restrictions?: {
    reason: string;
  };

  /** @description The object type: "chapter". */
  type: 'chapter';

  /** @description The Spotify URI for the chapter. */
  uri: string;
}

export interface Audiobook {
  /** @description The author(s) for the audiobook. */
  authors: AudiobookAuthor[];

  /** @description A list of the countries in which the audiobook can be played, identified by their ISO 3166-1 alpha-2 code. */
  available_markets: string[];

  /** @description The copyright statements of the audiobook. */
  copyrights: {
    text: string;
    type: string;
  }[];

  /** @description A description of the audiobook. HTML tags are stripped away from this field. */
  description: string;

  /** @description A description of the audiobook. This field may contain HTML tags. */
  html_description: string;

  /** @description The edition of the audiobook. */
  edition?: string;

  /** @description Whether or not the audiobook has explicit content. */
  explicit: boolean;

  /** @description External URLs for this audiobook. */
  external_urls: {
    spotify: string;
  };

  /** @description A link to the Web API endpoint providing full details of the audiobook. */
  href: string;

  /** @description The Spotify ID for the audiobook. */
  id: string;

  /** @description The cover art for the audiobook in various sizes, widest first. */
  images: {
    url: string;
    height: number;
    width: number;
  }[];

  /** @description A list of the languages used in the audiobook, identified by their ISO 639 code. */
  languages: string[];

  /** @description The media type of the audiobook. */
  media_type: string;

  /** @description The name of the audiobook. */
  name: string;

  /** @description The narrator(s) for the audiobook. */
  narrators: AudiobookNarrator[];

  /** @description The publisher of the audiobook. */
  publisher: string;

  /** @description The object type: "audiobook". */
  type: 'audiobook';

  /** @description The Spotify URI for the audiobook. */
  uri: string;

  /** @description The number of chapters in this audiobook. */
  total_chapters: number;
}

export interface AudiobookFullObject extends Audiobook {
  /** @description The chapters of the audiobook. */
  chapters: Pagination<AudiobookChapter>;
}
