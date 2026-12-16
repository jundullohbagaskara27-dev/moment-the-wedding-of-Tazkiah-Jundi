import React from 'react';
import { WATERCOLOR_THEME_BG_URL } from '../utils/photoComposer';

interface FloralPageBackdropProps {
  subtle?: boolean;
}

export const FloralPageBackdrop: React.FC<FloralPageBackdropProps> = ({
  subtle = true,
}) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#FAF5ED]"
    >
      <img
        src={WATERCOLOR_THEME_BG_URL}
        alt=""
        className={`h-full w-full object-cover object-center ${
          subtle ? 'opacity-45' : 'opacity-100'
        }`}
      />
      {subtle && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(250,245,237,0.45) 0%, rgba(250,245,237,0.84) 24%, rgba(250,245,237,0.86) 76%, rgba(250,245,237,0.55) 100%)',
          }}
        />
      )}
    </div>
  );
};
