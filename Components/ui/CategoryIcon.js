import Image from "next/image";

export default function CategoryIcon({ icon, size = 22, className = "" }) {
  return <Image src={`/${icon}.svg`} alt="" width={size} height={size} className={className} />;
}
