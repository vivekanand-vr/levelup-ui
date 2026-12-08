/** A burst of coloured dots around an element. Purely decorative DOM effect; removes itself after 1 s. */
export function celebrate(anchor?: Element | null): void {
  const css = getComputedStyle(document.documentElement);
  const colors = ["--accent", "--success", "--info", "--warning"].map((v) => css.getPropertyValue(v).trim());
  const r = anchor ? anchor.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  for (let i = 0; i < 28; i++) {
    const spark = document.createElement("div");
    spark.className = "rq-spark";
    spark.style.left = `${r.left + r.width / 2}px`;
    spark.style.top = `${r.top + r.height / 2}px`;
    spark.style.background = colors[i % colors.length];
    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 140;
    spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
    document.body.appendChild(spark);
    setTimeout(() => spark.remove(), 1000);
  }
}
