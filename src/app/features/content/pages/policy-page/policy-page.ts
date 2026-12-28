import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { catchError, of } from 'rxjs';
import { ApiError } from '@core/api/api-response';
import { ResponseStatus } from '@core/http/response-status';
import { ContentApi } from '@features/content/data-access/content-api';
import { RichText } from '@shared/components/rich-text/rich-text';

@Component({
  selector: 'app-policy-page',
  imports: [RouterLink, RouterLinkActive, RichText],
  templateUrl: './policy-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolicyPage {
  private readonly contentApi = inject(ContentApi);

  readonly slug = input.required<string>();

  protected readonly policies = toSignal(this.contentApi.getPolicies().pipe(catchError(() => of([]))), {
    initialValue: [],
  });

  protected readonly pageRes = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => this.contentApi.getPage(params),
  });

  protected readonly page = computed(() => (this.pageRes.hasValue() ? this.pageRes.value() : null));
  protected readonly notFound = computed(() => {
    const error = this.pageRes.error();
    return error instanceof ApiError && error.status === 404;
  });

  constructor() {
    const status = inject(ResponseStatus);
    effect(() => {
      if (this.notFound()) status.notFound();
    });
  }
}
