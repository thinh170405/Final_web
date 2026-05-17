<?php

namespace App\Http\Controllers;

use App\Models\Label;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LabelController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(['labels' => $request->user()->labels()->orderBy('name')->get()]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:50', Rule::unique('labels', 'name')->where('user_id', $request->user()->id)],
        ]);
        $label = $request->user()->labels()->create($data);
        return response()->json(['label' => $label], 201);
    }

    public function update(Request $request, Label $label)
    {
        $this->owns($request, $label);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:50', Rule::unique('labels', 'name')->where('user_id', $request->user()->id)->ignore($label->id)],
        ]);
        $label->update($data);
        return response()->json(['label' => $label]);
    }

    public function destroy(Request $request, Label $label)
    {
        $this->owns($request, $label);
        $label->notes()->detach();
        $label->delete();
        return response()->json(['message' => 'Đã xóa nhãn']);
    }

    private function owns(Request $request, Label $label): void
    {
        if ($label->user_id !== $request->user()->id) abort(403);
    }
}
