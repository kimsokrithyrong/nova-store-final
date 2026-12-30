/**
 * Makes a photo small enough to keep in local storage (about 5 MB in total).
 * The photo is drawn again on a canvas that is at most 700 pixels wide or high.
 */
export function shrinkPhoto(file: File, done: (photo: string) => void, failed: () => void) {
  const maxSize = 700;
  const reader = new FileReader();
  reader.onerror = failed;
  reader.onload = () => {
    const picture = new Image();
    picture.onerror = failed;
    picture.onload = () => {
      if (picture.width === 0 || picture.height === 0) {
        failed();
        return;
      }
      let scale = maxSize / Math.max(picture.width, picture.height);
      if (scale > 1) {
        scale = 1;
      }
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(picture.width * scale);
      canvas.height = Math.round(picture.height * scale);
      const pen = canvas.getContext('2d');
      if (pen === null) {
        failed();
        return;
      }
      pen.fillStyle = '#ffffff';
      pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
      done(canvas.toDataURL('image/jpeg', 0.8));
    };
    picture.src = reader.result as string;
  };
  reader.readAsDataURL(file);
}
