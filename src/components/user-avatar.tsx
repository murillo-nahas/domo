import { useState } from 'react';

type UserAvatarProps = {
  name: string;
  avatarUrl?: string;
  size?: 'sm' | 'lg';
};

const sizes = {
  sm: 'size-9 text-sm',
  lg: 'size-14 text-lg',
} as const;

export function UserAvatar({ name, avatarUrl, size = 'sm' }: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const initial = name.trim().charAt(0).toUpperCase() || 'D';
  const box = sizes[size];
  const showImage = Boolean(avatarUrl) && failedUrl !== avatarUrl;

  if (showImage && avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(avatarUrl)}
        className={`${box} shrink-0 rounded-full object-cover`}
      />
    );
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-white ${box}`}
    >
      {initial}
    </span>
  );
}
