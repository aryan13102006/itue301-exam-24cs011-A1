const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, email }) => {
  // Schedule work after the response can finish; never hold up the booking route.
  setImmediate(async () => {
    try {
      console.log(`[NOTIFY] start ${new Date().toISOString()} ${trackingId} ${destinationCity} ${email}`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log(`[NOTIFY] done ${new Date().toISOString()} ${trackingId}`);
    } catch (error) {
      console.error('[NOTIFY] failed', error);
    }
  });
});
