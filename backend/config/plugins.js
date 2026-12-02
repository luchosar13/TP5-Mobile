module.exports = ({ env }) => ({
  upload: env('CLOUDINARY_NAME')
    ? {
        config: {
          provider: 'cloudinary',
          providerOptions: {
            cloud_name: env('CLOUDINARY_NAME'),
            api_key: env('CLOUDINARY_KEY'),
            api_secret: env('CLOUDINARY_SECRET'),
          },
          actionOptions: {
            upload: { folder: env('CLOUDINARY_FOLDER', 'techstore') },
            uploadStream: { folder: env('CLOUDINARY_FOLDER', 'techstore') },
            delete: {},
          },
        },
      }
    : {},
});
