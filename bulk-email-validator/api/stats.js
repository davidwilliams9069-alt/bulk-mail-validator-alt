// Note: Vercel serverless functions are stateless.
// Stats reset on each cold start. For persistent stats,
// connect a database (e.g. Vercel KV / PlanetScale).
export default function handler(req, res) {
  res.status(200).json({
    totalJobsRun: 0,
    totalEmailsChecked: 0,
    totalValid: 0,
    totalInvalid: 0,
    avgValidRate: 0,
  });
}
