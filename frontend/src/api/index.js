import client from './client';

// Every backend response uses { success, data, error }. We unwrap `data`.
function unwrap(response) {
  return response.data.data;
}

export const authApi = {
  login: (email, password) =>
    client.post('/auth/login', { email, password }).then(unwrap),
};

export const artistsApi = {
  list: (category) =>
    client
      .get('/artists', { params: category ? { category } : {} })
      .then(unwrap)
      .then((d) => d.artists),

  reviews: (artistId, { page = 1, limit = 10 } = {}) =>
    client
      .get(`/artists/${artistId}/reviews`, { params: { page, limit } })
      .then(unwrap),
};

export const bookingsApi = {
  list: () => client.get('/bookings').then(unwrap).then((d) => d.bookings),

  create: (payload) =>
    client.post('/bookings', payload).then(unwrap).then((d) => d.booking),

  updateStatus: (id, status) =>
    client
      .patch(`/bookings/${id}/status`, { status })
      .then(unwrap)
      .then((d) => d.booking),
};
