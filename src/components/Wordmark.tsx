import Image from "next/image";
import Link from "next/link";
import logo from "../../public/logo-porto.png";
import { name } from "@/lib/site";

export default function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" className="wordmark" aria-label={name + " — Home"} onClick={onClick}>
      <Image src={logo} alt="" sizes="128px" />
    </Link>
  );
}
