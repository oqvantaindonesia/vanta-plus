import { memo, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import PlayerFrame from '../../ui/PlayerFrame';

const SOURCES = [
  { name: 'Server 1 (VidNest)', url: (id) => `https://vidnest.fun/movie/${id}` },
  { name: 'Server 2 (VidLink)', url: (id) => `https://vidlink.pro/movie/${id}?primaryColor=e4e4f4&secondaryColor=a2a2a2&iconColor=eefdec&poster=true&title=true&nextbutton=false&player=jw&autoplay=false` },
  { name: 'Server 3 (VidSrc RU)', url: (id) => `https://vidsrc-embed.ru/embed/movie/${id}?autoPlay=true` },
  { name: 'Server 4 (Super)', url: (id) => `https://multiembed.mov/?video_id=${id}&tmdb=1&autoPlay=true` },
];

const VideoPlayer = ({ movieId, title, onClose }) => {
    const [shouldRender, setShouldRender] = useState(false);
    const [sourceIdx, setSourceIdx] = useState(0);

    useEffect(() => {
        setShouldRender(false);
        const timer = setTimeout(() => setShouldRender(true), 150);
        return () => clearTimeout(timer);
    }, [movieId, sourceIdx]);

    if (!movieId) return null;

    const iframeSrc = SOURCES[sourceIdx].url(movieId);

    return (
        <PlayerFrame
            title={title}
            sources={SOURCES}
            sourceIdx={sourceIdx}
            onSource={setSourceIdx}
            onClose={onClose}
            iframeSrc={iframeSrc}
            iframeTitle={title || 'Pemutar video'}
            ready={shouldRender}
        />
    );
};

VideoPlayer.propTypes = {
    movieId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string,
    onClose: PropTypes.func,
};

export default memo(VideoPlayer);
