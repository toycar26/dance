import styled from "styled-components";

export const Grid = styled.div`
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-rows: repeat(6, minmax(0, 1fr));
  gap: 20px;
  padding: 20px;
`;

export const Card = styled.div`
  position: relative;
  background: rgba(255, 245, 232, 0.68);
  border: 1px solid rgba(255, 145, 0, 0.3);
  padding: 15px;
  backdrop-filter: blur(4px);
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
  min-height: 0;

  &::before,
  &::after {
    content: "";
    position: absolute;
    width: 10px;
    height: 10px;
    pointer-events: none;
    transition: 0.3s ease;
  }

  &::before {
    top: -1px;
    left: -1px;
    border-top: 2px solid #ea580c;
    border-left: 2px solid #ea580c;
  }

  &::after {
    right: -1px;
    bottom: -1px;
    border-right: 2px solid #ea580c;
    border-bottom: 2px solid #ea580c;
  }

  &:hover::before,
  &:hover::after {
    width: 100%;
    height: 100%;
    opacity: 0.45;
  }
`;

export const CardTitle = styled.div`
  font-size: calc(18px * var(--type-scale));
  margin-bottom: 10px;
  padding-left: 10px;
  border-left: 4px solid #fdb961;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  color: #5a4a42;
  letter-spacing: 0.08em;

  span {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: calc(12px * var(--type-scale));
    color: rgba(90, 40, 10, 0.55);
    font-weight: 400;
    letter-spacing: 0;
  }
`;

export const Body = styled.div<{ $lock?: boolean }>`
  flex: 1;
  min-height: 0;
  overflow: ${(props) => (props.$lock ? "hidden" : "auto")};
  display: ${(props) => (props.$lock ? "flex" : "block")};
  flex-direction: column;
`;
