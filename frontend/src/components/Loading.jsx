import { Mosaic } from "react-loading-indicators";

export const Loading = ({ text, speed }) => {
  return (
    <>
    <div data-testid="loading-indicator">
      <Mosaic
        color={["#33CCCC", "#C8D1D8", "#1A1A1A", "#005A9E"]}
        speedPlus={speed}
        size="large"
        text=""
        textColor="#bebebe"
      />
      <h3 data-testid="loading-text">{text}</h3>
    </div>
    </>
  );
};