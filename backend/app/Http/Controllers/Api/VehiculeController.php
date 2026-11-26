<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vehicule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class VehiculeController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            Vehicule::with(['directeurRegional.utilisateur'])->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'matricule' => ['required', 'string', 'max:20', 'unique:vehicule,matricule'],
            'marque' => ['required', 'string', 'max:50'],
            'etat' => [
                'nullable',
                Rule::in(['AVAILABLE', 'ON_MISSION', 'UNDER_MAINTENANCE', 'UNAVAILABLE']),
            ],
            'taux_carburant' => ['nullable', 'integer', 'min:0', 'max:100'],
            'id_dr' => ['required', 'integer', 'exists:directeur_regional,id_dr'],
        ]);

        $data['taux_carburant'] = $data['taux_carburant'] ?? 100;

        $vehicule = Vehicule::create($data);

        return response()->json(
            $vehicule->load(['directeurRegional.utilisateur']),
            201
        );
    }

    public function show(Vehicule $vehicule): JsonResponse
    {
        return response()->json(
            $vehicule->load(['directeurRegional.utilisateur'])
        );
    }

    public function update(Request $request, Vehicule $vehicule): JsonResponse
    {
        $data = $request->validate([
            'matricule' => [
                'sometimes',
                'string',
                'max:20',
                Rule::unique('vehicule', 'matricule')->ignore($vehicule->id_v, 'id_v'),
            ],
            'marque' => ['sometimes', 'string', 'max:50'],
            'etat' => [
                'sometimes',
                Rule::in(['AVAILABLE', 'ON_MISSION', 'UNDER_MAINTENANCE', 'UNAVAILABLE']),
            ],
            'taux_carburant' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'id_dr' => ['sometimes', 'integer', 'exists:directeur_regional,id_dr'],
        ]);

        $vehicule->update($data);

        return response()->json(
            $vehicule->load(['directeurRegional.utilisateur'])
        );
    }

    public function destroy(Vehicule $vehicule): JsonResponse
    {
        $vehicule->delete();

        return response()->json(null, 204);
    }
}
