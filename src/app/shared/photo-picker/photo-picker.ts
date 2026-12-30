import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { shrinkPhoto } from '../../services/photo.helper';

@Component({
  selector: 'app-photo-picker',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './photo-picker.html',
  styleUrl: './photo-picker.css',
})
export class PhotoPicker {
  @Input() photos: string[] = [];

  readonly maxPhotos = 5;
  link = '';
  error = '';

  onFilesSelected(event: Event) {
    this.error = '';
    const input = event.target as HTMLInputElement;
    if (input.files === null) {
      return;
    }
    let room = this.maxPhotos - this.photos.length;
    for (let i = 0; i < input.files.length; i++) {
      const file = input.files[i];
      if (!file.type.startsWith('image/')) {
        this.error = 'Please choose image files only.';
      } else if (room <= 0) {
        this.error = 'You can add up to ' + this.maxPhotos + ' photos.';
      } else {
        room = room - 1;
        shrinkPhoto(
          file,
          (photo) => {
            this.photos.push(photo);
          },
          () => {
            this.error = 'Could not read ' + file.name + '.';
          }
        );
      }
    }
    input.value = '';
  }

  addLink() {
    this.error = '';
    const address = this.link.trim();
    if (!address.startsWith('https://') && !address.startsWith('http://')) {
      this.error = 'A photo address starts with https://';
      return;
    }
    this.photos.push(address);
    this.link = '';
  }

  makeMain(index: number) {
    const chosen = this.photos[index];
    this.photos.splice(index, 1);
    this.photos.unshift(chosen);
  }

  remove(index: number) {
    this.photos.splice(index, 1);
  }
}
