const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: 'di147ckin',
  api_key: '671319942958958',
  api_secret: 'iPSjiCzkvdUwlYYIutPMLgi17uU',
});

console.log('Testing Cloudinary connection...');
console.log('Cloud Name:', cloudinary.config().cloud_name);
console.log('API Key:', cloudinary.config().api_key);

// Test with a simple data URI
const testImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

cloudinary.uploader.upload(testImage, {
  folder: 'test',
  resource_type: 'image',
})
  .then(result => {
    console.log('✓ Upload successful!');
    console.log('URL:', result.secure_url);
    console.log('Public ID:', result.public_id);

    // Clean up test image
    return cloudinary.uploader.destroy(result.public_id);
  })
  .then(() => {
    console.log('✓ Cleanup successful!');
  })
  .catch(error => {
    console.error('✗ Upload failed:');
    console.error(error);
  });
