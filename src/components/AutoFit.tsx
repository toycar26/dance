import { useLayoutEffect, type ComponentProps } from "react";
import styled from "styled-components";
import autofit from "autofit.js";

export const FIT_WIDTH = 1920;
export const FIT_HEIGHT = 1080;
const FIT_LIMIT = 0.1;

/** Same scale autofit.js applies to the map stage, including its 10% dead zone. */
export function fitScale() {
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  const scale = width / height < FIT_WIDTH / FIT_HEIGHT ? width / FIT_WIDTH : height / FIT_HEIGHT;
  return Math.abs(1 - scale) > FIT_LIMIT ? scale : 1;
}

const Wrapper = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 100;
  display: flex;
  flex-direction: column;
`;

export default function AutoFit(props: ComponentProps<typeof Wrapper>) {
  const id = "hunan-autofit";

  useLayoutEffect(() => {
    autofit.init({ el: `#${id}`, dw: FIT_WIDTH, dh: FIT_HEIGHT, resize: true, limit: FIT_LIMIT });
    return () => {
      autofit.off();
    };
  }, []);

  return <Wrapper id={id} {...props} />;
}
