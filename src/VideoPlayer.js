const VideoPlayer = ({ playLink }) => {
  return (
    <div>
      <iframe
        className="iframe"
        src={playLink}
        title="Video player"
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
      />
    </div>
  );
};

export default VideoPlayer;
