import { useEffect, useRef } from "react";

const MAX_DOTS = 420;
const BACKGROUND_WORD = "Namaste";

const BackgroundFragments = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (reducedMotion.matches) return undefined;

    let frameId;
    let viewWidth = window.innerWidth;
    let viewHeight = window.innerHeight;
    let scrollY = window.scrollY;
    let pointerX = -1000;
    let pointerY = -1000;
    let pointerActive = false;
    let pointerOverControl = false;
    let fragments = [];

    const updateFragmentHomes = () => {
      const hero = document.querySelector(".hero");
      const heroBounds = hero?.getBoundingClientRect();
      const fontSize = Math.max(42, Math.min(viewWidth * 0.12, 144));
      const mask = document.createElement("canvas");
      const maskContext = mask.getContext("2d");
      if (!maskContext) return;

      mask.width = Math.min(Math.round(viewWidth * 0.88), 960);
      mask.height = Math.ceil(fontSize * 1.45);
      maskContext.fillStyle = "#fff";
      maskContext.font = `700 ${fontSize}px "Segoe UI", Arial, sans-serif`;
      maskContext.textAlign = "center";
      maskContext.textBaseline = "middle";
      maskContext.fillText(BACKGROUND_WORD, mask.width / 2, mask.height / 2, mask.width);

      const image = maskContext.getImageData(0, 0, mask.width, mask.height);
      const sampleStep = Math.max(5, Math.round(fontSize / 20));
      const points = [];
      for (let y = 0; y < mask.height; y += sampleStep) {
        for (let x = 0; x < mask.width; x += sampleStep) {
          if (image.data[(y * mask.width + x) * 4 + 3] > 128) {
            points.push({ x, y });
          }
        }
      }

      const pointStep = Math.max(1, Math.ceil(points.length / MAX_DOTS));
      const centerX = viewWidth / 2;
      const centerY = heroBounds
        ? heroBounds.top + scrollY + heroBounds.height * 0.52
        : viewHeight / 2 + scrollY;
      fragments = points.filter((_, index) => index % pointStep === 0).map((point) => ({
        homeX: centerX + point.x - mask.width / 2,
        homeY: centerY + point.y - mask.height / 2,
        size: 1.2 + Math.random() * 0.7,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
      }));

      fragments.forEach((fragment) => {
        fragment.x = fragment.homeX;
        fragment.y = fragment.homeY - scrollY;
      });
    };

    const scheduleFrame = () => {
      if (frameId === undefined) frameId = window.requestAnimationFrame(drawFrame);
    };

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      viewWidth = window.innerWidth;
      viewHeight = window.innerHeight;
      scrollY = window.scrollY;
      canvas.width = Math.round(viewWidth * pixelRatio);
      canvas.height = Math.round(viewHeight * pixelRatio);
      canvas.style.width = `${viewWidth}px`;
      canvas.style.height = `${viewHeight}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      updateFragmentHomes();
      scheduleFrame();
    };

    function drawFrame() {
      frameId = undefined;
      context.clearRect(0, 0, viewWidth, viewHeight);
      context.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue("--fragment-ink").trim();
      let unsettled = false;

      fragments.forEach((fragment) => {
        const targetY = fragment.homeY - scrollY;
        const dx = fragment.homeX - fragment.x;
        const dy = targetY - fragment.y;
        fragment.vx += dx * 0.065;
        fragment.vy += dy * 0.065;

        const cursorDx = fragment.x - pointerX;
        const cursorDy = fragment.y - pointerY;
        const cursorDistance = Math.hypot(cursorDx, cursorDy);
        const influenceRadius = pointerOverControl ? 420 : 96;
        if (pointerActive && cursorDistance < influenceRadius) {
          const force = ((influenceRadius - cursorDistance) / influenceRadius)
            * (pointerOverControl ? 1.1 : 1.35);
          fragment.vx += (cursorDx / (cursorDistance || 1)) * force;
          fragment.vy += (cursorDy / (cursorDistance || 1)) * force;
        }

        fragment.vx *= 0.84;
        fragment.vy *= 0.84;
        fragment.x += fragment.vx;
        fragment.y += fragment.vy;
        if (Math.abs(fragment.vx) > 0.08 || Math.abs(fragment.vy) > 0.08) {
          unsettled = true;
        }

        if (fragment.y < -8 || fragment.y > viewHeight + 8) return;
        context.save();
        context.beginPath();
        context.arc(fragment.x, fragment.y, fragment.size, 0, Math.PI * 2);
        context.fill();
        context.restore();
      });

      if (unsettled) scheduleFrame();
    }

    const handlePointerMove = (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      pointerActive = true;
      pointerOverControl = event.target instanceof Element
        && Boolean(event.target.closest("a, button, input, select, textarea, [role='button']"));
      scheduleFrame();
    };

    const handlePointerLeave = () => {
      pointerActive = false;
      pointerOverControl = false;
      scheduleFrame();
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
      scheduleFrame();
    };

    const themeObserver = new MutationObserver(scheduleFrame);
    const heroObserver = new ResizeObserver(resize);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    const hero = document.querySelector(".hero");
    if (hero) heroObserver.observe(hero);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    if (finePointer.matches) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerleave", handlePointerLeave);
    }

    resize();

    return () => {
      themeObserver.disconnect();
      heroObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      if (frameId !== undefined) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="background-fragments" aria-hidden="true" />;
};

export default BackgroundFragments;
