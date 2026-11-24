import { useSpotlight } from "../../hooks/useSpotlight";

// image=true -> the very light hover used for boxes that contain a picture.
export default function SpotCard({ as: Tag = "div", image = false, className = "", children, ...rest }) {
  const spot = useSpotlight();
  return (
    <Tag {...spot} className={`spot ${image ? "spot-image" : "spot-lift"} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}