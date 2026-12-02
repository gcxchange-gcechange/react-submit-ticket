/* eslint-disable @typescript-eslint/no-floating-promises */

import * as React from 'react';
import { IHttpClientOptions, AadHttpClient, HttpClientResponse } from '@microsoft/sp-http';
import {
  TextField,
  Dropdown,
  IDropdownOption,
  MessageBar,
  MessageBarType,
  MessageBarButton,
  Spinner,
  SpinnerSize
} from '@fluentui/react';
import styles from './SubmitTicket.module.scss';
//import * as strings from 'SubmitTicketWebPartStrings';
import { ISubmitTicketProps } from './ISubmitTicketProps';
import { ISubmitTicketState } from './ISubmitTicketState';

import { SelectLanguage } from './SelectLanguage';

const dateRange: IDropdownOption[] = [
  { key: '7', text: '7 days' },
  { key: '30', text: '30 days' },
  { key: '90', text: '90 days' },
];

export default class SubmitTicket extends React.Component<ISubmitTicketProps, ISubmitTicketState> {

  constructor(props: ISubmitTicketProps, state: ISubmitTicketState) {
    super(props);

    // Initialize the state of the component
    this.state = {
      reasonOneVal: {key: '', text: ''},
      reasonTwoVal: {key: '', text: ''},
      ticketDescription: '',
      startDate: '',
      endDate: '',
      pageURL: '',
      emailTo: '',
      attachImage: undefined,
      displayMessage: '',
      isLoading: false,
      reasonConcernVal : {key: '', text: ''}
    };
  }

  public strings = SelectLanguage(this.props.prefLang);

  public async componentDidUpdate (prevProps:ISubmitTicketProps): Promise<void>{
    if (prevProps.prefLang !== this.props.prefLang) {
      this.strings = SelectLanguage(this.props.prefLang);
      await this.props.updateWebPart();
    }
  }


  // Example placeholder options
  public options: IDropdownOption[] = [
    { key: 'I am experiencing an issue on gcxchange | Je rencontre un problème sur gcéchange', text: this.strings.ReasonIssue },
    { key: 'ProB', text: this.strings.ProB},
    { key: "I need assistance using gcxchange | J'ai besoin d'aide avec gcéchange", text: this.strings.ReasonAssistance },
    { key: "I would like to request statistics on my page | Je souhaite obtenir les statistiques de ma page", text: this.strings.ReasonData },
    { key: "Report a concern", text: this.strings.ReasonConcern },
    { key: "Other (please specify) | Autre (veuillez préciser)", text: this.strings.ReasonOther },
  ];

  private sendTicket(): void {
    this.setState({
      isLoading: true,
    });
    console.log("startdate",this.state.startDate)
    console.log("endDate",this.state.endDate)

    const reqHeaders: Headers = new Headers();
    const reqBody = new FormData();
    reqBody.append('email', this.props.currentUser.email);
    reqBody.append('reasonOneVal', this.state.reasonOneVal.key);
    reqBody.append('reasonTwoVal', '');
    reqBody.append('ticketDescription', this.state.ticketDescription || '');
    reqBody.append('pageURL', this.state.pageURL || '');
    reqBody.append('startDate', this.state.startDate || '');
    reqBody.append('endDate', this.state.endDate || '');
    reqBody.append('emailTo', this.state.emailTo || '');
    reqBody.append('attachment', this.state.attachImage || '');
    reqBody.append('reasonConcernVal', this.state.reasonConcernVal.key );

    
    const options: IHttpClientOptions = {
      headers: reqHeaders,
      body: reqBody
    };

    this.props.context.aadHttpClientFactory
      // Add Client
      .getClient('')
      .then((client: AadHttpClient): void => {
        client
          // Add URL
          .post('', AadHttpClient.configurations.v1, options)
          .then((response: HttpClientResponse) => {
            console.log("RESPONSE",response);
            if (response.status === 200) {
              this.setState({
                displayMessage: 'success',
                reasonOneVal: { key: '', text: '' },
                ticketDescription: '',
                startDate: '',
                endDate: '',
                pageURL: '',
                emailTo: '',
                attachImage: undefined,
                isLoading: false,
                reasonConcernVal: {key: '', text: ''}
              });
            } else {
              this.setState({
                isLoading: false,
                displayMessage: 'error'
              });
            }
            return response.json();
          })
      });
  }

  public render(): React.ReactElement<ISubmitTicketProps> {
    return (
      <div className={ styles.submitTicket }>
        <div className={ styles.container }>
          <div className={ styles.row }>
            {(this.state.displayMessage === 'success') &&
              <MessageBar role="alert"
              messageBarType={MessageBarType.success}
              >
                {this.strings.MessageSuccess}
              </MessageBar>
            }
            {(this.state.displayMessage === 'error') &&
              <MessageBar aria-live="assertive" tabIndex={0}
                messageBarType={MessageBarType.severeWarning}
                actions={
                  <div>
                    <MessageBarButton
                      onClick={ async () => {
                        await this.sendTicket();
                      }}
                    >
                      {this.strings.MessageButtonResubmit}
                    </MessageBarButton>
                  </div>
                }
              >
                {this.strings.MessageError}
              </MessageBar>
            }
            <div className={ styles.column }>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await this.sendTicket();
                }}
              >
                <TextField
                  label={this.strings.EmailLabel}
                  value={this.props.currentUser.email}
                  className={ styles.inputHolder }
                  required
                />
                <Dropdown
                  label={this.strings.ReasonOneLabel}
                  placeholder={this.strings.SelectPlaceHolder}
                  options={this.options}
                  required
                  className={ styles.inputHolder }
                  onChange={(e, o) => {
                    if (o) {
                      this.setState({
                        reasonOneVal: { key: o.key as string, text: o.text as string },
                        reasonTwoVal: { key: '', text: '' },
                        ticketDescription: '',
                        displayMessage: ''
                      });
                    }
                  }}
                />
                {
                  (this.state.reasonOneVal.key === 'I am experiencing an issue on gcxchange | Je rencontre un problème sur gcéchange' || this.state.reasonOneVal.key === "ProB") &&
                  <div>
                    <TextField
                      label={ this.strings.PageLabel }
                      className={ styles.inputHolder }
                      onChange={(e, o) => {
                        this.setState({
                          pageURL: o,
                        })
                      }}
                    />
                    <TextField
                      label={this.strings.DescriptionLabel}
                      multiline
                      rows={4}
                      required
                      className={ styles.inputHolder }
                      onChange={(e, o) => {
                        this.setState({
                          ticketDescription: o,
                        })
                      }}
                    />
                    <div className={styles.fileHolder}>
                      <label htmlFor="issueFile">
                        { this.strings.AttachLabel }
                      </label>
                      <input
                        type="file"
                        id="issueFile"
                        onChange={({ target }) => {
                          this.setState({
                            attachImage: target.files?.[0],
                          });
                        }}
                      />
                    </div>
                  </div>
                }
                {
                  (this.state.reasonOneVal.key === "I need assistance using gcxchange | J'ai besoin d'aide avec gcéchange") &&
                  <div>
                    <TextField
                      label={ this.strings.PageLabel }
                      className={ styles.inputHolder }
                      onChange={(e, o) => {
                        this.setState({
                          pageURL: o,
                        })
                      }}
                    />
                    <TextField
                      label={this.strings.DescriptionLabel}
                      multiline
                      rows={4}
                      required
                      className={ styles.inputHolder }
                      onChange={(e, o) => {
                        this.setState({
                          ticketDescription: o,
                        })
                      }}
                    />
                    <div className={styles.fileHolder}>
                      <label htmlFor="assistFile">
                        { this.strings.AttachLabel }
                      </label>
                      <input
                        type="file"
                        id="assistFile"
                        onChange={({ target }) => {
                          this.setState({
                            attachImage: target.files?.[0],
                          });
                        }}
                      />
                    </div>
                  </div>
                }
                {
                  (this.state.reasonOneVal.key === "I would like to request statistics on my page | Je souhaite obtenir les statistiques de ma page") &&
                  <div>
                    <TextField
                      label={ this.strings.PageLabel }
                      className={ styles.inputHolder }
                      onChange={(e, o) => {
                        this.setState({
                          pageURL: o,
                        })
                      }}
                    />
                    <Dropdown
                      label={ this.strings.DateLabel }
                      placeholder={this.strings.SelectPlaceHolder}
                      options={dateRange}
                      required
                      className={ styles.inputHolder }
                      onChange={(e, o) => {
                        const today = new Date();
                        const startDate = new Date();
                        if (o?.key === '7') {
                          startDate.setDate(startDate.getDate()-7);
                        } else if (o?.key === '30') {
                          startDate.setDate(startDate.getDate()-30);
                        } else if ( o?.key === '90') {
                          startDate.setDate(startDate.getDate()-90);
                        }
                        this.setState({
                          startDate: startDate.toISOString(),
                          endDate: today.toISOString()
                        });
                      }}
                    />
                    <TextField
                      label={ this.strings.EmailToLabel }
                      className={ styles.inputHolder }
                      onChange={(e, o) => {
                        this.setState({
                          emailTo: o,
                        })
                      }}
                    />
                    <TextField
                      label={this.strings.DescriptionLabel}
                      multiline
                      rows={4}
                      required
                      className={ styles.inputHolder }
                      onChange={(e, o) => {
                        this.setState({
                          ticketDescription: o,
                        })
                      }}
                    />
                  </div>
                }
                {
                  (this.state.reasonOneVal.key === "Other (please specify) | Autre (veuillez préciser)") &&
                  <div>
                    <TextField
                      label={ this.strings.PageLabel }
                      className={ styles.inputHolder }
                      onChange={(e, o) => {
                        this.setState({
                          pageURL: o,
                        })
                      }}
                    />
                   
                    <TextField
                      label={this.strings.DescriptionLabel}
                      multiline
                      rows={4}
                      required
                      className={ styles.inputHolder }
                      onChange={(e, o) => {
                        this.setState({
                          ticketDescription: o,
                        })
                      }}
                    />
                    <div className={styles.fileHolder}>
                      <label htmlFor="otherFile">
                        { this.strings.AttachLabel }
                      </label>
                      <input
                        type="file"
                        id="otherFile"
                        onChange={({ target }) => {
                          this.setState({
                            attachImage: target.files?.[0],
                          });
                        }}
                      />
                    </div>
                  </div>
                }
                 {
                  ( this.state.reasonOneVal.key === "Report a concern") &&
                  <div>
                    <TextField
                      label={ this.strings.PageLabel }
                      className={ styles.inputHolder }
                      onChange={(e, o) => {
                        this.setState({
                          pageURL: o,
                        })
                      }}
                    />
                     <Dropdown
                        label={this.strings.ReasonConcern_SubSection_Title}
                        required
                        onChange={(e, o) => {
                          if(o) {
                            this.setState({
                              reasonConcernVal : {key: o?.key as string, text: o?.text as string}
                            })
                          }
                        }}
                        placeholder={this.strings.ReasonConcern_Placeholder}
                        options={[
                          { key: 'A', text: this.strings.ReasonConcern_A },
                          { key: 'B', text: this.strings.ReasonConcern_B },
                          { key: 'C', text: this.strings.ReasonConcern_C },
                          { key: 'D', text: this.strings.ReasonConcern_D },
                          { key: 'E', text: this.strings.ReasonConcern_E },
                          { key: 'F', text: this.strings.ReasonConcern_F },
                        ]}
                      />
                    <TextField
                      label={this.strings.DescriptionLabel}
                      multiline
                      rows={4}
                      required
                      className={ styles.inputHolder }
                      onChange={(e, o) => {
                        this.setState({
                          ticketDescription: o,
                        })
                      }}
                    />
                    <div className={styles.fileHolder}>
                      <label htmlFor="otherFile">
                        { this.strings.AttachLabel }
                      </label>
                      <input
                        type="file"
                        id="otherFile"
                        onChange={({ target }) => {
                          this.setState({
                            attachImage: target.files?.[0],
                          });
                        }}
                      />
                    </div>
                  </div>
                }

                <input
                    disabled={
                        this.state.reasonOneVal.key === "Report a concern"
                            ? !this.state.reasonConcernVal.key || !this.state.ticketDescription?.trim()
                            : !this.state.ticketDescription?.trim()
                    }
                    className={styles.button}
                    type="submit"
                    value={this.strings.SubmitLabel}
                />
                {this.state.isLoading &&
                  <Spinner ariaLive="polite" label={this.strings.LoadingSubmitTicket} ariaLabel={this.strings.LoadingSubmitTicket} size={SpinnerSize.medium} />
                }
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
