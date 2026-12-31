// The site-wide scroll ride: on desktop the Moving United truck lays a road
// down the page (Journey.tsx), and at every size the logo is put together
// piece by piece on the way.
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Journey from "./Journey";
import LogoBuilder from "./LogoBuilder";

const ScrollRoad = () => {
  const { pathname } = useLocation();
  const [mounted, setMounted] = useState(false);
  // client-only: the road depends on the window size and scroll position
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return (
    <>
      <Journey key={`d${pathname}`} />
      <LogoBuilder key={`l${pathname}`} />
    </>
  );
};

export default ScrollRoad;
