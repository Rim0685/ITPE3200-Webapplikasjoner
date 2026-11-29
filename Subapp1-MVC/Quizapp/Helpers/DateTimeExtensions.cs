// The Helpers folder contains small reusable code used by several views.
// This class shows UTC times from the database in Norwegian time.

using System.Globalization;

namespace Quizapp.Helpers
{
    public static class DateTimeExtensions
    {
        private static readonly TimeZoneInfo NorwegianTimeZone = FindNorwegianTimeZone();

        // Converts a UTC time to Norwegian time, e.g. "29 Nov 2026, 22:30".
        public static string ToNorwegianTime(this DateTime utcTime)
        {
            var utc = DateTime.SpecifyKind(utcTime, DateTimeKind.Utc);
            var local = TimeZoneInfo.ConvertTimeFromUtc(utc, NorwegianTimeZone);

            return local.ToString("d MMM yyyy, HH:mm", CultureInfo.GetCultureInfo("en-GB"));
        }

        // Windows and Linux/macOS use different names for the same time zone.
        private static TimeZoneInfo FindNorwegianTimeZone()
        {
            try
            {
                return TimeZoneInfo.FindSystemTimeZoneById("Europe/Oslo");
            }
            catch (TimeZoneNotFoundException)
            {
                return TimeZoneInfo.FindSystemTimeZoneById("W. Europe Standard Time");
            }
        }
    }
}