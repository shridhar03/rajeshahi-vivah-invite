import { BASE_PATH } from "@/lib/paths";

export default function NotFound() {
  return (
    <html lang="mr"><body style={{ background: "#1a0508", color: "#F8F1E3", display: "grid", placeItems: "center", minHeight: "100vh", fontFamily: "serif" }}>
      <p>॥ पृष्ठ सापडले नाही · Page not found ॥ <a href={`${BASE_PATH}/mr/`} style={{ color: "#C9A227" }}>↩</a></p>
    </body></html>
  );
}
