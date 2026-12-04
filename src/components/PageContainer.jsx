// Shared page width and horizontal gutter, so the header, pages and footer line up at every breakpoint.
// Vertical spacing is left to the caller (className).
export default function PageContainer({ className = '', ...props }) {
  return <div className={`mx-auto w-full max-w-[1400px] px-4 sm:px-6 ${className}`} {...props} />
}
