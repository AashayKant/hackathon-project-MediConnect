import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Stethoscope, Building, Star, MapPin, Heart } from 'lucide-react';
import Link from 'next/link';

export default async function FavoritesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const patientProfile = await db.patientProfile.findUnique({
    where: { userId: user.id },
  });

  if (!patientProfile) redirect('/auth/register-role');

  const favorites = await db.favorite.findMany({
    where: { patientId: patientProfile.id },
    include: {
      doctor: {
        include: { hospital: true },
      },
      hospital: true,
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">Your Favorites</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Quick access to your preferred clinics and doctors.</p>
      </div>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((fav) => {
            if (fav.doctor) {
              const doc = fav.doctor;
              return (
                <Card key={fav.id} className="relative overflow-hidden bg-white dark:bg-slate-950">
                  <CardContent className="p-5 flex flex-col justify-between h-full min-h-[160px]">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/10 text-teal-650">
                          <Stethoscope className="h-4.5 w-4.5" />
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">{doc.name}</h3>
                          <p className="text-[9px] text-primary font-bold uppercase">{doc.specialization}</p>
                        </div>
                      </div>
                      <p className="text-[10px] text-muted-foreground">{doc.qualification}</p>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {doc.hospital.name}
                      </p>
                    </div>
                    <div className="flex justify-between items-center mt-4">
                      <div className="flex items-center gap-1 text-xs">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-bold text-slate-800 dark:text-slate-100">{doc.averageRating.toFixed(1)}</span>
                      </div>
                      <Link href="/dashboard/patient/book">
                        <Button size="sm" className="h-8 text-[10px] bg-primary">Book Again</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            }
            return null;
          })}
        </div>
      ) : (
        <Card className="p-8 text-center bg-slate-50/50 dark:bg-slate-900/10 border-dashed border-2 border-slate-200">
          <p className="text-xs text-muted-foreground">You haven&apos;t added any favorites yet.</p>
        </Card>
      )}
    </div>
  );
}
