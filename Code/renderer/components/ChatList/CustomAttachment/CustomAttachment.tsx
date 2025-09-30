import React from 'react';
import ImageGallery, { ReactImageGalleryItem } from 'react-image-gallery';
import 'react-image-gallery/styles/css/image-gallery.css';
import { Attachment, AttachmentProps, GalleryProps } from 'stream-chat-react';

const CustomGallery: React.FC<GalleryProps> = (props) => {
  const { images } = props;
  console.log('CustomGallery images:', images); // Debugging log

  const updatedImages: ReactImageGalleryItem[] = [];

  Object.values(images).forEach((image) => {
    if (image.image_url) {
      updatedImages.push({ original: image.image_url });
    }
  });

  return <ImageGallery items={updatedImages} />;
};

const CustomAttachment: React.FC<AttachmentProps> = (props) => {
  console.log('CustomAttachment props:', props); // Debugging log
  return <Attachment {...props} Gallery={CustomGallery} />;
};

export default CustomAttachment;
