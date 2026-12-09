import { SITE } from "@/lib/site";

type OwnerAvatarProps = {
  size: number;
  className?: string;
  /** true khi tên đã hiển thị ngay cạnh ảnh (tránh trình đọc màn hình đọc lặp) */
  decorative?: boolean;
  src?: string;
  name?: string;
};

export function OwnerAvatar({
  size,
  className = "",
  decorative = false,
  src,
  name = SITE.owner.name,
}: OwnerAvatarProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src || SITE.owner.avatar}
      alt={decorative ? "" : `Ảnh đại diện của ${name}`}
      width={size}
      height={size}
      className={`shrink-0 rounded-full bg-black ${className}`}
    />
  );
}
