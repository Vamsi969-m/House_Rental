import { useState } from "react";
import { Share2 } from "lucide-react";

function ShareListing({ title }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        return;
      }
    }

    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button type="button" className="share-button" onClick={share}>
      <Share2 size={16} />
      {copied ? "Link copied" : "Share"}
    </button>
  );
}

export default ShareListing;
