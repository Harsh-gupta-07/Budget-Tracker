"use client";
import { useState } from "react";
import Image from "next/image";

export default function PasswordInput({ id, value, onChange, error, autoComplete = "current-password", placeholder = "••••••••" }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={`field pr-11 ${error ? "field-error" : ""}`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md hover:bg-raised"
        aria-label={show ? "Hide password" : "Show password"}
      >
        <Image src={show ? "/eye-hidden.svg" : "/eye-visible.svg"} alt="" width={20} height={20} />
      </button>
    </div>
  );
}
