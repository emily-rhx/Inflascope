import Image from "next/image";
import { Dumbbell, Home, Laptop, PawPrint, Plane, Shirt, Sparkles, Utensils } from "lucide-react";

const art = [
  { match: /beaut|skin|hair|makeup|wellness/i, Icon: Sparkles, label: "Beauty & wellness" },
  { match: /food|drink|kitchen/i, Icon: Utensils, label: "Food & drink" },
  { match: /home|interior|garden/i, Icon: Home, label: "Home & living" },
  { match: /pet|dog|cat/i, Icon: PawPrint, label: "Pets" },
  { match: /fashion|cloth|accessor/i, Icon: Shirt, label: "Fashion" },
  { match: /fit|sport|health/i, Icon: Dumbbell, label: "Fitness" },
  { match: /tech|digital|gadget/i, Icon: Laptop, label: "Technology" },
  { match: /travel|outdoor/i, Icon: Plane, label: "Travel" },
];

export function CampaignArtwork({ imageUrl, category, productName, compact = false }: { imageUrl?: string | null; category: string; productName: string; compact?: boolean }) {
  const item = art.find(({ match }) => match.test(category)) || art[0];
  const Icon = item.Icon;
  return <div className={`campaign-artwork ${compact ? "campaign-artwork-compact" : ""}`} data-category={item.label.toLowerCase().replaceAll(" ", "-")}>
    {imageUrl ? <Image src={imageUrl} alt={productName} fill sizes={compact ? "180px" : "(max-width: 760px) 86vw, 420px"} /> : <><div className="campaign-art-shape campaign-art-shape-one" /><div className="campaign-art-shape campaign-art-shape-two" /><Icon aria-hidden="true" /><span>{category}</span></>}
  </div>;
}

export function CategoryIcon({ category }: { category: string }) {
  const item = art.find(({ match }) => match.test(category)) || art[0];
  return <item.Icon aria-hidden="true" />;
}
