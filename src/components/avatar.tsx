type AvatarProps = {
  username: string;
  avatarUrl?: string | null;
  size?: number;
};

/** Shows the user's avatar URL, or their initial on a colored circle. */
export function Avatar({ username, avatarUrl, size = 48 }: AvatarProps) {
  const style = { width: size, height: size };
  if (avatarUrl) {
    return (
      // Avatars are arbitrary external URLs, so skip next/image's domain allowlist.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={`@${username}`}
        style={style}
        className="shrink-0 rounded-full bg-zinc-200 object-cover dark:bg-zinc-800"
      />
    );
  }
  return (
    <div
      aria-hidden
      style={{ ...style, fontSize: size * 0.4 }}
      className="flex shrink-0 items-center justify-center rounded-full bg-sky-500 font-bold text-white uppercase"
    >
      {username[0]}
    </div>
  );
}
