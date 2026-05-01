const mongoose = require('mongoose');

const ArtworkSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '', maxlength: 500 },
  image: { type: String, required: true },
  category: { type: String, default: 'Autre', enum: ['Peinture', 'Dessin', 'Sculpture', 'Photographie', 'Art Numérique', 'Illustration', 'Autre'] },
  artist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Artwork', ArtworkSchema);
