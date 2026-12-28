export interface StoryFile {
  /** Whether any story or the meta declares `args`. */
  args: boolean;
  /** Whether the meta declares `component`. */
  component: boolean;
  /** Story export names, in file order. */
  names: string[];
  /** The default-exported meta's `title`. */
  title: string | null;
}

export interface CompareStoriesOptions {
  /** Port-only stories kept on purpose. */
  allowedExtra?: readonly string[];
  /** Require the meta's `component` when React declares one. */
  checkComponent?: boolean;
  /** `Vue` or `Angular`, used in the messages. */
  label: string;
  /** Stories recorded as not ported; see `unportedStories`. */
  unported?: Set<string>;
}

export function parseStories(src: string): StoryFile;
export function componentSlug(title: string): string;
export function unportedStories(deviationsText: string): Set<string>;
export function compareStories(
  react: StoryFile,
  port: StoryFile,
  options: CompareStoriesOptions,
): string[];
