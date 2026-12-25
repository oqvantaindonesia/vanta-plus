import { memo, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import PlayerFrame from '../../ui/PlayerFrame';

const SOURCES = [
  { name: 'Server 1 (VidNest)', url: (id, s, e) => `https://vidnest.fun/tv/${id}/${s}/${e}` },
  { name: 'Server 2 (VidLink)', url: (id, s, e) => `https://vidlink.pro/tv/${id}/${s}/${e}?primaryColor=e4e4f4&secondaryColor=a2a2a2&iconColor=eefdec&poster=true&title=true&nextbutton=false&player=jw&autoplay=false` },
  { name: 'Server 3 (VidSrc RU)', url: (id, s, e) => `https://vidsrc-embed.ru/embed/tv/${id}/${s}/${e}` },
  { name: 'Server 4 (Super)', url: (id, s, e) => `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}` },
];

const VideoPlayer = ({ tvId, season = 1, episode = 1, title, onClose }) => {
    const [shouldRender, setShouldRender] = useState(false);
    const [sourceIdx, setSourceIdx] = useState(0);

    useEffect(() => {
        setShouldRender(false);
        const timer = setTimeout(() => setShouldRender(true), 150);
        return () => clearTimeout(timer);
    }, [tvId, season, episode, sourceIdx]);

    if (!tvId) return null;

    const iframeSrc = SOURCES[sourceIdx].url(tvId, season, episode);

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
    tvId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    season: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    episode: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    title: PropTypes.string,
    onClose: PropTypes.func,
};

export default memo(VideoPlayer);
