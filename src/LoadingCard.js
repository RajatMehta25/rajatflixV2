import React from "react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const LoadingCard = () => {
  return (
    <SkeletonTheme baseColor="rgba(255, 255, 255, 0.08)" highlightColor="rgba(125, 211, 252, 0.22)">
      <p style={{ width: "100%" }}>
        <Skeleton height={30} />
      </p>
    </SkeletonTheme>
  );
};

export default LoadingCard;
