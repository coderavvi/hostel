import React from 'react';

const ImageModal = ({ isOpen, onClose, imageUrl }) => {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80"
      onClick={onClose}
    >
      <div className="relative" onClick={(e) => e.stopPropagation()}>
        <img
          src={imageUrl}
          alt="Full Size"
          className="max-h-[90vh] max-w-[90vw] rounded shadow-lg"
          style={{ userSelect: 'none', pointerEvents: 'auto' }}
          onContextMenu={(e) => e.preventDefault()}
        />
        <button
          className="absolute top-2 right-2 bg-black bg-opacity-60 text-white rounded-full p-2 text-xl hover:bg-opacity-80"
          onClick={onClose}
        >
          &times;
        </button>
      </div>
    </div>
  );
};

export default ImageModal;
