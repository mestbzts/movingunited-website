// The Moving United logo. Shows the navy version on light backgrounds and the
// white version in dark mode.
import logoLight from "@/assets/logo-light.webp";
import logoDark from "@/assets/logo-dark.webp";

const Logo = ({ className = "" }: { className?: string }) => (
  <>
    <img src={logoLight} alt="Moving United" width={800} height={229} className={`dark:hidden ${className}`} />
    <img src={logoDark} alt="Moving United" width={800} height={229} className={`hidden dark:block ${className}`} />
  </>
);

export default Logo;
