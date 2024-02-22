import { ResizableBox as ReactResizableBox } from "react-resizable";
import "react-resizable/css/styles.css";

import type { ICommonResizableBox } from "@/types";

export default function ResizableBox(props: ICommonResizableBox) {
  // Props
  const { children, width = 600, height = 300, resizable = true, style = {}, className = "" } = props;

  return (
    <div style={{ marginLeft: 20 }} className="ml-5">
      <div
        style={{
          display: "inline-block",
          width: "auto",
          background: "white",
          padding: ".5rem",
          ...style,
        }}
      >
        {resizable ? (
          <ReactResizableBox width={width} height={height}>
            <div
              style={{
                width: "100%",
                height: "100%",
              }}
              className={className}
            >
              {children}
            </div>
          </ReactResizableBox>
        ) : (
          <div
            style={{
              width: `${width}px`,
              height: `${height}px`,
            }}
            className={className}
          >
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
