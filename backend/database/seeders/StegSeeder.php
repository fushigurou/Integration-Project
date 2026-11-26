<?php

namespace Database\Seeders;

use App\Models\DirecteurGeneral;
use App\Models\DirecteurRegional;
use App\Models\Utilisateur;
use App\Models\Vehicule;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class StegSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            Vehicule::query()->delete();
            DirecteurRegional::query()->delete();
            DirecteurGeneral::query()->delete();
            Utilisateur::query()->delete();

            $password = 'steg1234';

            $dgUser = Utilisateur::create([
                'nom' => 'Ben Ali',
                'prenom' => 'Mohamed',
                'email' => 'dg@steg.tn',
                'password' => $password,
                'num' => '71 000 000',
                'cin' => '00000001',
                'adresse' => 'Tunis',
            ]);
            DirecteurGeneral::create([
                'id_dg' => $dgUser->id_user,
                'role' => 'DG',
            ]);

            $drs = [
                [
                    'nom' => 'Ben Salah',
                    'prenom' => 'Karim',
                    'email' => 'dr.tunis@steg.tn',
                    'num' => '98 123 456',
                    'cin' => '07845123',
                    'adresse' => 'La Marsa, Tunis',
                    'nom_region' => 'Tunis',
                ],
                [
                    'nom' => 'Trabelsi',
                    'prenom' => 'Amel',
                    'email' => 'a.trabelsi@steg.tn',
                    'num' => '97 654 321',
                    'cin' => '08123456',
                    'adresse' => 'Sfax Ville',
                    'nom_region' => 'Sfax',
                ],
                [
                    'nom' => 'Jlassi',
                    'prenom' => 'Sami',
                    'email' => 's.jlassi@steg.tn',
                    'num' => '55 210 987',
                    'cin' => '06778899',
                    'adresse' => 'Khezama, Sousse',
                    'nom_region' => 'Sousse',
                ],
            ];

            $drIds = [];
            foreach ($drs as $row) {
                $user = Utilisateur::create([
                    'nom' => $row['nom'],
                    'prenom' => $row['prenom'],
                    'email' => $row['email'],
                    'password' => $password,
                    'num' => $row['num'],
                    'cin' => $row['cin'],
                    'adresse' => $row['adresse'],
                ]);
                DirecteurRegional::create([
                    'id_dr' => $user->id_user,
                    'role' => 'DR',
                    'nom_region' => $row['nom_region'],
                ]);
                $drIds[$row['nom_region']] = $user->id_user;
            }

            $vehicles = [
                ['matricule' => '215 TUN 4521', 'marque' => 'Peugeot Partner', 'region' => 'Tunis', 'etat' => 'AVAILABLE', 'taux_carburant' => 85],
                ['matricule' => '198 TUN 7710', 'marque' => 'Renault Kangoo', 'region' => 'Tunis', 'etat' => 'ON_MISSION', 'taux_carburant' => 42],
                ['matricule' => '224 TUN 1033', 'marque' => 'Isuzu D-Max', 'region' => 'Tunis', 'etat' => 'AVAILABLE', 'taux_carburant' => 100],
                ['matricule' => '176 TUN 9082', 'marque' => 'Citroën Berlingo', 'region' => 'Tunis', 'etat' => 'UNDER_MAINTENANCE', 'taux_carburant' => 15],
                ['matricule' => '230 TUN 3345', 'marque' => 'Toyota Hilux', 'region' => 'Sfax', 'etat' => 'AVAILABLE', 'taux_carburant' => 70],
                ['matricule' => '211 TUN 6620', 'marque' => 'Dacia Dokker', 'region' => 'Sfax', 'etat' => 'AVAILABLE', 'taux_carburant' => 55],
                ['matricule' => '207 TUN 5518', 'marque' => 'Fiat Doblo', 'region' => 'Sousse', 'etat' => 'ON_MISSION', 'taux_carburant' => 28],
            ];
            foreach ($vehicles as $v) {
                Vehicule::create([
                    'matricule' => $v['matricule'],
                    'marque' => $v['marque'],
                    'etat' => $v['etat'],
                    'taux_carburant' => $v['taux_carburant'],
                    'id_dr' => $drIds[$v['region']],
                ]);
            }
        });
    }
}
